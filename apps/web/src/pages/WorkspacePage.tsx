import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  FileUp,
  FileText,
  Sparkles,
  GitBranch,
  ClipboardCheck,
  Trash2,
  Edit3,
  Check,
  X,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import type { ConceptItem, MaterialItem } from '../types/api';
import { MasteryBadge } from '../components/common/MasteryBadge';

interface WorkspaceDetail {
  id: string;
  title: string;
  subject: string;
  targetTopic: string;
  description?: string | null;
  isDemo: boolean;
  materials: MaterialItem[];
  concepts: ConceptItem[];
}

export function WorkspacePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [tab, setTab] = useState<'TEXT' | 'PDF' | 'TOPIC'>('TEXT');
  const [materialTitle, setMaterialTitle] = useState('');
  const [textContent, setTextContent] = useState('');
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['workspace', id],
    queryFn: () => apiRequest<{ workspace: WorkspaceDetail }>(`/workspaces/${id}`),
    enabled: Boolean(id),
  });

  const workspace = data?.workspace;

  const uploadMaterialMutation = useMutation({
    mutationFn: async () => {
      setErrorMsg('');
      setStatusMsg('');
      if (tab === 'PDF') {
        if (!pdfFile) throw new Error('Please select a PDF file first.');
        const form = new FormData();
        form.append('file', pdfFile);
        return apiRequest(`/workspaces/${id}/materials`, {
          method: 'POST',
          body: form,
        });
      }
      return apiRequest(`/workspaces/${id}/materials`, {
        method: 'POST',
        body: JSON.stringify({
          title: materialTitle || `${workspace?.targetTopic ?? 'Study'} Material`,
          sourceType: tab,
          content: textContent,
        }),
      });
    },
    onSuccess: () => {
      setTextContent('');
      setPdfFile(null);
      setStatusMsg('Learning material processed and saved.');
      queryClient.invalidateQueries({ queryKey: ['workspace', id] });
    },
    onError: (err: Error) => setErrorMsg(err.message),
  });

  const loadDemoMaterialMutation = useMutation({
    mutationFn: () =>
      apiRequest(`/workspaces/${id}/materials`, {
        method: 'POST',
        body: JSON.stringify({ sourceType: 'DEMO' }),
      }),
    onSuccess: () => {
      setStatusMsg('Demonstration material loaded (clearly labelled as Demo Dataset).');
      queryClient.invalidateQueries({ queryKey: ['workspace', id] });
    },
    onError: (err: Error) => setErrorMsg(err.message),
  });

  const extractMutation = useMutation({
    mutationFn: (useDemoDataset: boolean) =>
      apiRequest<{
        source: string;
        concepts: ConceptItem[];
        prerequisitesCount: number;
      }>(`/workspaces/${id}/extract-concepts`, {
        method: 'POST',
        body: JSON.stringify({ useDemoDataset }),
      }),
    onSuccess: (res) => {
      setStatusMsg(
        `Extracted ${res.concepts.length} concepts and validated ${res.prerequisitesCount} prerequisite edges (${res.source}).`
      );
      queryClient.invalidateQueries({ queryKey: ['workspace', id] });
    },
    onError: (err: Error) => setErrorMsg(err.message),
  });

  const updateConceptMutation = useMutation({
    mutationFn: (payload: { conceptId: string; title: string; description: string }) =>
      apiRequest(`/concepts/${payload.conceptId}`, {
        method: 'PATCH',
        body: JSON.stringify({
          title: payload.title,
          description: payload.description,
        }),
      }),
    onSuccess: () => {
      setEditingId(null);
      queryClient.invalidateQueries({ queryKey: ['workspace', id] });
    },
  });

  const deleteConceptMutation = useMutation({
    mutationFn: (conceptId: string) =>
      apiRequest(`/concepts/${conceptId}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['workspace', id] }),
  });

  if (isLoading) {
    return (
      <div className="p-8 rounded-xl bg-white border border-oryn-border text-sm text-oryn-slate">
        Loading workspace...
      </div>
    );
  }

  if (!workspace) {
    return (
      <div className="p-8 rounded-xl bg-white border border-oryn-border text-sm text-red-700">
        Workspace not found.
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-oryn-blue">
              {workspace.subject}
            </span>
            {workspace.isDemo && (
              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                Demonstration Dataset
              </span>
            )}
          </div>
          <h1 className="mt-1 text-2xl font-bold text-oryn-navy">
            {workspace.title}
          </h1>
          <p className="text-sm text-oryn-slate">
            Target topic: <strong className="text-oryn-text">{workspace.targetTopic}</strong>
          </p>
        </div>

        {workspace.concepts.length > 0 && (
          <div className="flex flex-wrap gap-2.5">
            <Link
              to={`/workspaces/${id}/graph`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-oryn-border bg-white text-sm font-medium text-oryn-navy hover:bg-oryn-soft"
            >
              <GitBranch className="w-4 h-4 text-oryn-blue" aria-hidden="true" />
              <span>Concept Graph</span>
            </Link>
            <button
              type="button"
              onClick={() => navigate(`/workspaces/${id}/assessment`)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-oryn-blue text-white text-sm font-semibold hover:bg-blue-600"
            >
              <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
              <span>Start Diagnostic</span>
            </button>
          </div>
        )}
      </div>

      {statusMsg && (
        <div
          role="status"
          className="p-3.5 rounded-xl bg-green-50 border border-green-200 text-sm text-oryn-green"
        >
          {statusMsg}
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700"
        >
          {errorMsg}
        </div>
      )}

      {/* Material Ingestion */}
      <section className="oryn-card p-6 rounded-xl bg-white border border-oryn-border space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-oryn-navy">
              1. Ingest Learning Material
            </h2>
            <p className="text-xs text-oryn-slate">
              Upload a PDF, paste study notes, enter a topic, or load the Gradient Descent demo material.
            </p>
          </div>
          <button
            type="button"
            onClick={() => loadDemoMaterialMutation.mutate()}
            disabled={loadDemoMaterialMutation.isPending}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-oryn-soft border border-oryn-border text-xs font-medium text-oryn-navy hover:bg-slate-100"
          >
            <Sparkles className="w-3.5 h-3.5 text-oryn-blue" aria-hidden="true" />
            <span>Load Gradient Descent Demo Material</span>
          </button>
        </div>

        <div className="flex gap-2 border-b border-oryn-border pb-2" role="tablist">
          {(['TEXT', 'PDF', 'TOPIC'] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                tab === t
                  ? 'bg-oryn-navy text-white'
                  : 'text-oryn-slate hover:bg-oryn-soft'
              }`}
            >
              {t === 'TEXT' ? 'Paste Notes' : t === 'PDF' ? 'Upload PDF' : 'Topic Prompt'}
            </button>
          ))}
        </div>

        {tab === 'PDF' ? (
          <div className="space-y-3">
            <label
              htmlFor="pdf-upload"
              className="block p-6 border-2 border-dashed border-oryn-border rounded-xl text-center cursor-pointer hover:border-oryn-blue"
            >
              <FileUp className="w-7 h-7 text-oryn-blue mx-auto mb-2" aria-hidden="true" />
              <span className="text-sm font-medium text-oryn-navy block">
                {pdfFile ? pdfFile.name : 'Choose a PDF file (max 5 MB)'}
              </span>
              <span className="text-xs text-oryn-slate">
                Text is extracted safely on the server using pdfjs-dist.
              </span>
              <input
                id="pdf-upload"
                type="file"
                accept="application/pdf"
                className="sr-only"
                onChange={(e) => setPdfFile(e.target.files?.[0] ?? null)}
              />
            </label>
          </div>
        ) : (
          <div className="space-y-3">
            <input
              type="text"
              value={materialTitle}
              onChange={(e) => setMaterialTitle(e.target.value)}
              placeholder="Material title (optional)"
              aria-label="Material title"
              className="w-full px-3.5 py-2 rounded-lg border border-oryn-border text-sm"
            />
            <textarea
              rows={5}
              value={textContent}
              onChange={(e) => setTextContent(e.target.value)}
              placeholder={
                tab === 'TOPIC'
                  ? 'Describe what you want to learn and any areas where you feel stuck...'
                  : 'Paste lecture notes, textbook excerpts, or study material here...'
              }
              aria-label="Learning material content"
              className="w-full px-3.5 py-2.5 rounded-lg border border-oryn-border text-sm"
            />
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-oryn-slate">
            {workspace.materials.length} material item(s) saved in this workspace.
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => uploadMaterialMutation.mutate()}
              disabled={uploadMaterialMutation.isPending}
              className="px-4 py-2 rounded-lg border border-oryn-border bg-white text-sm font-medium text-oryn-navy hover:bg-oryn-soft disabled:opacity-60"
            >
              {uploadMaterialMutation.isPending ? 'Saving...' : 'Save Material'}
            </button>
            <button
              type="button"
              onClick={() => extractMutation.mutate(workspace.isDemo)}
              disabled={extractMutation.isPending}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-oryn-blue text-white text-sm font-semibold hover:bg-blue-600 disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>
                {extractMutation.isPending
                  ? 'Extracting Concepts...'
                  : 'Extract Concepts & Prerequisites'}
              </span>
            </button>
          </div>
        </div>

        {workspace.materials.length > 0 && (
          <div className="pt-3 border-t border-oryn-border flex flex-wrap gap-2">
            {workspace.materials.map((m) => (
              <span
                key={m.id}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-oryn-soft border border-oryn-border text-xs text-oryn-navy"
              >
                <FileText className="w-3.5 h-3.5 text-oryn-blue" aria-hidden="true" />
                <span>{m.title}</span>
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Concept Review */}
      <section className="oryn-card p-6 rounded-xl bg-white border border-oryn-border space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-oryn-navy">
              2. Review Extracted Concepts ({workspace.concepts.length})
            </h2>
            <p className="text-xs text-oryn-slate">
              Verify, edit, or remove concepts before running your diagnostic assessment.
            </p>
          </div>
        </div>

        {workspace.concepts.length === 0 ? (
          <div className="p-6 rounded-xl bg-oryn-soft text-center text-sm text-oryn-slate">
            No concepts extracted yet. Save material above and click{' '}
            <strong>Extract Concepts &amp; Prerequisites</strong>.
          </div>
        ) : (
          <div className="space-y-3">
            {workspace.concepts.map((c) => {
              const mastery = c.masteryRecords?.[0];
              const isEditing = editingId === c.id;

              return (
                <div
                  key={c.id}
                  className="p-4 rounded-xl border border-oryn-border bg-oryn-soft/60 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                >
                  <div className="flex-1 space-y-1.5">
                    {isEditing ? (
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="w-full px-3 py-1.5 rounded border border-oryn-border text-sm font-semibold"
                        />
                        <textarea
                          rows={2}
                          value={editDesc}
                          onChange={(e) => setEditDesc(e.target.value)}
                          className="w-full px-3 py-1.5 rounded border border-oryn-border text-sm"
                        />
                      </div>
                    ) : (
                      <>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-semibold text-oryn-navy">
                            {c.title}
                          </h3>
                          <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-white border border-oryn-border text-oryn-slate">
                            {c.difficulty}
                          </span>
                          <MasteryBadge
                            band={mastery?.band ?? 'UNASSESSED'}
                            score={mastery?.score}
                          />
                        </div>
                        <p className="text-sm text-oryn-text">{c.description}</p>
                        <p className="text-xs text-oryn-slate">
                          <strong>Objective:</strong> {c.learningObjective}
                        </p>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {isEditing ? (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            updateConceptMutation.mutate({
                              conceptId: c.id,
                              title: editTitle,
                              description: editDesc,
                            })
                          }
                          aria-label="Save concept edits"
                          className="p-1.5 rounded-lg bg-oryn-green text-white"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          aria-label="Cancel concept edit"
                          className="p-1.5 rounded-lg bg-white border border-oryn-border text-oryn-slate"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(c.id);
                            setEditTitle(c.title);
                            setEditDesc(c.description);
                          }}
                          aria-label={`Edit ${c.title}`}
                          className="p-1.5 rounded-lg text-oryn-slate hover:text-oryn-navy hover:bg-white"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteConceptMutation.mutate(c.id)}
                          aria-label={`Delete ${c.title}`}
                          className="p-1.5 rounded-lg text-oryn-slate hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
