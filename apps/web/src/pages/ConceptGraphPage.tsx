import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ReactFlow,
  Background,
  Controls,
  MarkerType,
  type Node,
  type Edge,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ListTree,
  GitBranch,
  BookOpen,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import type { GraphNodeData, GraphPayload } from '../types/api';
import { MasteryBadge, ConfidenceBadge } from '../components/common/MasteryBadge';
import { useAccessibility } from '../contexts/AccessibilityContext';

function getNodeColors(node: GraphNodeData) {
  if (node.band === 'STRONG') {
    return { bg: '#F0FDF4', border: '#16A34A', text: '#14532D' };
  }
  if (node.band === 'PROFICIENT') {
    return { bg: '#EFF6FF', border: '#3B82F6', text: '#1E3A8A' };
  }
  if (node.band === 'DEVELOPING') {
    return { bg: '#FFFBEB', border: '#D97706', text: '#78350F' };
  }
  if (node.band === 'FOUNDATIONAL_REVISION') {
    return { bg: '#FEF2F2', border: '#DC2626', text: '#7F1D1D' };
  }
  return { bg: '#F8FAFC', border: '#94A3B8', text: '#0F172A' };
}

export function ConceptGraphPage() {
  const { id } = useParams<{ id: string }>();
  const { settings } = useAccessibility();
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'VISUAL' | 'TEXTUAL'>(
    settings.textFirstMode ? 'TEXTUAL' : 'VISUAL'
  );

  const { data, isLoading, error } = useQuery({
    queryKey: ['graph', id],
    queryFn: () => apiRequest<GraphPayload>(`/workspaces/${id}/graph`),
    enabled: Boolean(id),
  });

  const { flowNodes, flowEdges } = useMemo(() => {
    if (!data) return { flowNodes: [] as Node[], flowEdges: [] as Edge[] };

    const order =
      data.validation.topologicalOrder.length > 0
        ? data.validation.topologicalOrder
        : data.nodes.map((n) => n.id);

    // Compute depth layer for clean DAG positioning
    const depthMap = new Map<string, number>();
    for (const nodeId of order) {
      const incoming = data.edges.filter((e) => e.target === nodeId);
      const maxParentDepth = incoming.reduce(
        (max, e) => Math.max(max, depthMap.get(e.source) ?? 0),
        -1
      );
      depthMap.set(nodeId, maxParentDepth + 1);
    }

    const layerCounts = new Map<number, number>();
    const nodeMap = new Map(data.nodes.map((n) => [n.id, n]));

    const nodes: Node[] = order
      .map((nodeId) => nodeMap.get(nodeId))
      .filter((n): n is GraphNodeData => Boolean(n))
      .map((n) => {
        const layer = depthMap.get(n.id) ?? 0;
        const row = layerCounts.get(layer) ?? 0;
        layerCounts.set(layer, row + 1);
        const colors = getNodeColors(n);

        return {
          id: n.id,
          position: { x: layer * 250 + 30, y: row * 125 + 40 },
          data: {
            label: (
              <div className="text-left">
                <div className="text-xs font-bold" style={{ color: colors.text }}>
                  {n.title}
                </div>
                <div className="mt-1 text-[11px] text-slate-600">
                  {n.score !== null ? `${n.score}% mastery` : 'Unassessed'}
                  {n.isRecommendedNext ? ' · Next' : ''}
                </div>
              </div>
            ),
          },
          style: {
            background: colors.bg,
            border: `${n.isRecommendedNext ? 3 : 2}px solid ${
              n.isRecommendedNext ? '#3B82F6' : colors.border
            }`,
            borderRadius: '12px',
            padding: '10px 14px',
            width: 190,
            boxShadow: n.isRecommendedNext
              ? '0 0 0 4px rgba(59, 130, 246, 0.18)'
              : '0 1px 2px rgba(15, 23, 42, 0.06)',
          },
        };
      });

    const edges: Edge[] = data.edges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      animated: false,
      markerEnd: { type: MarkerType.ArrowClosed, color: '#142C52' },
      style: { stroke: '#142C52', strokeWidth: 2 },
    }));

    return { flowNodes: nodes, flowEdges: edges };
  }, [data]);

  if (isLoading) {
    return (
      <div className="p-8 rounded-xl bg-white border border-oryn-border text-sm text-oryn-slate">
        Loading concept intelligence graph...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div
        role="alert"
        className="p-6 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700"
      >
        Unable to load concept graph.
      </div>
    );
  }

  const selectedNode =
    data.nodes.find((n) => n.id === selectedNodeId) ??
    data.nodes.find((n) => n.isRecommendedNext) ??
    data.nodes[0] ??
    null;

  const incomingEdges = selectedNode
    ? data.edges.filter((e) => e.target === selectedNode.id)
    : [];
  const outgoingEdges = selectedNode
    ? data.edges.filter((e) => e.source === selectedNode.id)
    : [];
  const nodeTitleMap = new Map(data.nodes.map((n) => [n.id, n.title]));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-oryn-navy">
            Concept Intelligence Graph
          </h1>
          <p className="text-sm text-oryn-slate">
            Directed prerequisite dependencies validated as an acyclic graph.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex rounded-lg border border-oryn-border bg-white p-1"
            role="group"
            aria-label="Graph view mode"
          >
            <button
              type="button"
              onClick={() => setViewMode('VISUAL')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium ${
                viewMode === 'VISUAL'
                  ? 'bg-oryn-navy text-white'
                  : 'text-oryn-slate hover:text-oryn-navy'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Visual Graph</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('TEXTUAL')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium ${
                viewMode === 'TEXTUAL'
                  ? 'bg-oryn-navy text-white'
                  : 'text-oryn-slate hover:text-oryn-navy'
              }`}
            >
              <ListTree className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Accessible Text View</span>
            </button>
          </div>

          <Link
            to={`/workspaces/${id}/assessment`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-oryn-blue text-white text-xs font-semibold hover:bg-blue-600"
          >
            <span>Run Diagnostic</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Validation Status Banner */}
      <div
        className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 text-sm ${
          data.validation.valid
            ? 'bg-green-50 border-green-200 text-oryn-green'
            : 'bg-red-50 border-red-200 text-red-700'
        }`}
      >
        <div className="flex items-center gap-2">
          {data.validation.valid ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          <span>
            {data.validation.valid
              ? `Graph validated: ${data.nodes.length} concepts, ${data.edges.length} directed prerequisite edges, 0 cycles.`
              : data.validation.errors.join(' ')}
          </span>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Graph or Accessible Text View */}
        <div className="lg:col-span-2 space-y-4">
          {viewMode === 'VISUAL' && !settings.textFirstMode ? (
            <div className="oryn-card h-[460px] rounded-xl bg-white border border-oryn-border overflow-hidden">
              <ReactFlow
                nodes={flowNodes}
                edges={flowEdges}
                fitView
                onNodeClick={(_evt, node) => setSelectedNodeId(node.id)}
              >
                <Background color="#E2E8F0" gap={20} />
                <Controls />
              </ReactFlow>
            </div>
          ) : (
            <div
              className="oryn-card p-5 rounded-xl bg-white border border-oryn-border space-y-4"
              aria-label="Textual Concept Dependency Graph"
            >
              <h2 className="text-base font-semibold text-oryn-navy">
                Topological Prerequisite Sequence (Accessible Text View)
              </h2>
              <ol className="space-y-3">
                {(data.validation.topologicalOrder.length > 0
                  ? data.validation.topologicalOrder
                  : data.nodes.map((n) => n.id)
                ).map((nodeId, idx) => {
                  const node = data.nodes.find((n) => n.id === nodeId);
                  if (!node) return null;
                  const reqs = data.edges
                    .filter((e) => e.target === node.id)
                    .map((e) => nodeTitleMap.get(e.source))
                    .filter(Boolean);

                  return (
                    <li
                      key={node.id}
                      className="p-3.5 rounded-lg border border-oryn-border bg-oryn-soft"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedNodeId(node.id)}
                          className="text-sm font-semibold text-oryn-navy hover:text-oryn-blue text-left"
                        >
                          {idx + 1}. {node.title}
                        </button>
                        <MasteryBadge band={node.band} score={node.score} />
                      </div>
                      <p className="mt-1 text-xs text-oryn-slate">
                        Prerequisites:{' '}
                        {reqs.length > 0 ? reqs.join(', ') : 'None (Foundational Root)'}
                      </p>
                    </li>
                  );
                })}
              </ol>
            </div>
          )}

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-4 text-xs text-oryn-slate px-1">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-oryn-green" /> Strong (80–100%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-oryn-blue" /> Proficient (60–79%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-amber-500" /> Developing (40–59%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-red-600" /> Foundational Revision (0–39%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-slate-400" /> Unassessed
            </span>
          </div>
        </div>

        {/* Node Detail Panel */}
        <aside className="oryn-card p-5 rounded-xl bg-white border border-oryn-border space-y-4 h-fit">
          {selectedNode ? (
            <>
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-oryn-slate">
                  Selected Concept
                </div>
                <h2 className="mt-1 text-lg font-bold text-oryn-navy">
                  {selectedNode.title}
                </h2>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <MasteryBadge band={selectedNode.band} score={selectedNode.score} />
                  <ConfidenceBadge
                    confidence={selectedNode.confidence}
                    evidenceCount={selectedNode.evidenceCount}
                  />
                </div>
              </div>

              <p className="text-sm text-oryn-text leading-relaxed">
                {selectedNode.description}
              </p>

              <div className="p-3 rounded-lg bg-oryn-soft border border-oryn-border text-xs">
                <strong className="text-oryn-navy block mb-1">Learning Objective</strong>
                <span className="text-oryn-slate">{selectedNode.learningObjective}</span>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-oryn-slate mb-2">
                  Required Prerequisites ({incomingEdges.length})
                </h3>
                {incomingEdges.length === 0 ? (
                  <p className="text-xs text-oryn-slate">
                    Foundational root concept — no prerequisites required.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {incomingEdges.map((e) => (
                      <li
                        key={e.id}
                        className="p-2.5 rounded-lg bg-oryn-soft border border-oryn-border text-xs"
                      >
                        <div className="font-semibold text-oryn-navy">
                          {nodeTitleMap.get(e.source)}
                        </div>
                        <p className="mt-0.5 text-oryn-slate">{e.relationshipReason}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-oryn-slate mb-1.5">
                  Unlocks ({outgoingEdges.length})
                </h3>
                {outgoingEdges.length === 0 ? (
                  <p className="text-xs text-oryn-slate">Target outcome concept.</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {outgoingEdges.map((e) => (
                      <button
                        key={e.id}
                        type="button"
                        onClick={() => setSelectedNodeId(e.target)}
                        className="px-2.5 py-1 rounded-md bg-blue-50 text-oryn-blue text-xs font-medium hover:bg-blue-100"
                      >
                        {nodeTitleMap.get(e.target)}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <Link
                to={`/concepts/${selectedNode.id}/lesson`}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-oryn-navy text-white text-sm font-medium hover:bg-slate-800"
              >
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                <span>Open Adaptive Lesson</span>
              </Link>
            </>
          ) : (
            <p className="text-sm text-oryn-slate">
              Select a node to inspect its prerequisites and mastery evidence.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
