export interface GraphNode {
  id: string;
  title: string;
}

export interface GraphEdge {
  id?: string;
  prerequisiteId: string;
  dependentId: string;
  reason?: string;
  confidence?: number;
}

export interface GraphValidationResult {
  valid: boolean;
  errors: string[];
  cyclePath: string[] | null;
  topologicalOrder: string[];
}

/**
 * Validates a directed concept prerequisite graph and computes its topological order.
 * Rejects self-edges, duplicate edges, unknown node references, and cycles.
 */
export function validateAndSortGraph(
  nodes: GraphNode[],
  edges: GraphEdge[]
): GraphValidationResult {
  const nodeIds = new Set(nodes.map((n) => n.id));
  const nodeTitles = new Map(nodes.map((n) => [n.id, n.title]));
  const errors: string[] = [];
  const seenEdges = new Set<string>();
  const adjacency = new Map<string, string[]>();
  const inDegree = new Map<string, number>();

  for (const node of nodes) {
    adjacency.set(node.id, []);
    inDegree.set(node.id, 0);
  }

  for (const edge of edges) {
    if (!nodeIds.has(edge.prerequisiteId)) {
      errors.push(`Unknown prerequisite concept ID: ${edge.prerequisiteId}`);
      continue;
    }
    if (!nodeIds.has(edge.dependentId)) {
      errors.push(`Unknown dependent concept ID: ${edge.dependentId}`);
      continue;
    }
    if (edge.prerequisiteId === edge.dependentId) {
      const label = nodeTitles.get(edge.prerequisiteId) ?? edge.prerequisiteId;
      errors.push(`Self-edge detected on concept "${label}"`);
      continue;
    }

    const key = `${edge.prerequisiteId}->${edge.dependentId}`;
    if (seenEdges.has(key)) {
      const fromLabel = nodeTitles.get(edge.prerequisiteId) ?? edge.prerequisiteId;
      const toLabel = nodeTitles.get(edge.dependentId) ?? edge.dependentId;
      errors.push(`Duplicate prerequisite edge: "${fromLabel}" -> "${toLabel}"`);
      continue;
    }

    seenEdges.add(key);
    adjacency.get(edge.prerequisiteId)!.push(edge.dependentId);
    inDegree.set(edge.dependentId, (inDegree.get(edge.dependentId) ?? 0) + 1);
  }

  // Kahn's algorithm for topological sort
  const queue: string[] = [];
  for (const [id, deg] of inDegree.entries()) {
    if (deg === 0) {
      queue.push(id);
    }
  }

  const topologicalOrder: string[] = [];
  const localInDegree = new Map(inDegree);

  while (queue.length > 0) {
    const current = queue.shift()!;
    topologicalOrder.push(current);

    for (const neighbor of adjacency.get(current) ?? []) {
      const nextDeg = (localInDegree.get(neighbor) ?? 0) - 1;
      localInDegree.set(neighbor, nextDeg);
      if (nextDeg === 0) {
        queue.push(neighbor);
      }
    }
  }

  let cyclePath: string[] | null = null;
  if (topologicalOrder.length < nodes.length) {
    cyclePath = findCycle(nodes.map((n) => n.id), adjacency);
    const cycleNames = cyclePath
      ? cyclePath.map((id) => nodeTitles.get(id) ?? id).join(' -> ')
      : 'unknown cycle';
    errors.push(`Cycle detected in prerequisite graph: ${cycleNames}`);
  }

  return {
    valid: errors.length === 0,
    errors,
    cyclePath,
    topologicalOrder: errors.length === 0 ? topologicalOrder : [],
  };
}

function findCycle(
  nodeIds: string[],
  adjacency: Map<string, string[]>
): string[] | null {
  const WHITE = 0;
  const GRAY = 1;
  const BLACK = 2;

  const color = new Map<string, number>();
  const parent = new Map<string, string | null>();
  for (const id of nodeIds) {
    color.set(id, WHITE);
    parent.set(id, null);
  }

  for (const startId of nodeIds) {
    if (color.get(startId) !== WHITE) continue;

    const dfs = (u: string): string[] | null => {
      color.set(u, GRAY);
      for (const v of adjacency.get(u) ?? []) {
        if (color.get(v) === GRAY) {
          // Reconstruct cycle from v to u
          const path = [v, u];
          let curr = parent.get(u) ?? null;
          while (curr && curr !== v) {
            path.push(curr);
            curr = parent.get(curr) ?? null;
          }
          path.push(v);
          return path.reverse();
        }
        if (color.get(v) === WHITE) {
          parent.set(v, u);
          const found = dfs(v);
          if (found) return found;
        }
      }
      color.set(u, BLACK);
      return null;
    };

    const cycle = dfs(startId);
    if (cycle) return cycle;
  }

  return null;
}

/**
 * Returns all ancestor prerequisite IDs for a given concept, ordered from earliest root to closest prerequisite.
 */
export function getPrerequisiteChain(
  conceptId: string,
  edges: GraphEdge[],
  topologicalOrder: string[]
): string[] {
  const reverseAdj = new Map<string, string[]>();
  for (const edge of edges) {
    const list = reverseAdj.get(edge.dependentId) ?? [];
    list.push(edge.prerequisiteId);
    reverseAdj.set(edge.dependentId, list);
  }

  const ancestors = new Set<string>();
  const stack = [...(reverseAdj.get(conceptId) ?? [])];

  while (stack.length > 0) {
    const curr = stack.pop()!;
    if (ancestors.has(curr)) continue;
    ancestors.add(curr);
    for (const prev of reverseAdj.get(curr) ?? []) {
      if (!ancestors.has(prev)) {
        stack.push(prev);
      }
    }
  }

  const orderIndex = new Map(topologicalOrder.map((id, idx) => [id, idx]));
  return Array.from(ancestors).sort(
    (a, b) => (orderIndex.get(a) ?? 0) - (orderIndex.get(b) ?? 0)
  );
}
