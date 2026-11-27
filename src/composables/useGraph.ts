/**
 * useGraph.ts — 无向图的深度优先 / 广度优先遍历
 *
 * 每个遍历函数返回 Step[]，由 useAnimation 逐步播放：
 *   - DFS：进入顶点变 visiting 并压入递归栈，回溯时变 visited 并出栈
 *   - BFS：顶点入队时变 queued，出队检查邻接点时变 visiting，检查完毕变 visited
 *
 * 生成步骤时用局部 visited / queue 模拟，action 中只改 reactive state。
 */
import { reactive, ref } from 'vue';
import type {
  GraphState,
  GraphEdge,
  Step,
  GraphAlgorithm,
  GraphKind,
  GraphOpType,
} from '@/types';
import { GRAPH_PRESETS, type GraphPreset } from '@/data/code-snippets-graph';

export function useGraph() {
  const state = reactive<GraphState>({
    kind: 'matrix',
    nodes: [],
    edges: [],
    algorithm: 'dfs',
    startId: null,
    visitOrder: [],
    dfsStack: [],
    bfsQueue: [],
    distance: {},
  });

  const currentCode = ref<GraphOpType>('init');
  const currentNote = ref<string>('');

  // ========== 建图 ==========
  function resetTraversal() {
    for (const n of state.nodes) n.status = 'normal';
    for (const e of state.edges) e.status = 'normal';
    state.visitOrder = [];
    state.dfsStack = [];
    state.bfsQueue = [];
    state.distance = {};
  }

  function load(preset: GraphPreset) {
    state.nodes = preset.nodes.map((n) => ({
      id: n.id,
      label: n.label,
      x: n.x,
      y: n.y,
      status: 'normal',
    }));
    state.edges = preset.edges.map(([from, to, weight], i) => {
      const edge: GraphEdge = {
        id: `ge-${i}-${from}-${to}`,
        from,
        to,
        weight,
        status: 'normal',
      };
      return edge;
    });
    state.startId = preset.nodes[0]?.id ?? null;
    resetTraversal();
    currentCode.value = 'init';
    currentNote.value = `已加载示例「${preset.name}」`;
  }

  function buildPreset(presetId: string) {
    const preset = GRAPH_PRESETS.find((p) => p.id === presetId) ?? GRAPH_PRESETS[0];
    load(preset);
  }

  function setKind(kind: GraphKind) {
    state.kind = kind;
    currentNote.value = kind === 'matrix' ? '已切换为邻接矩阵存储' : '已切换为邻接表存储';
  }

  function setStart(id: string) {
    if (!state.nodes.some((n) => n.id === id)) return;
    state.startId = id;
    resetTraversal();
    currentCode.value = 'init';
    currentNote.value = `已选择起点 ${labelOf(id)}`;
  }

  function clear() {
    state.nodes = [];
    state.edges = [];
    state.startId = null;
    resetTraversal();
    currentCode.value = 'init';
    currentNote.value = '';
  }

  // ========== 辅助 ==========
  function labelOf(id: string): string {
    return state.nodes.find((n) => n.id === id)?.label ?? id;
  }

  /** 邻接表：邻居按 edges 出现顺序收集 */
  function adjacency(): Record<string, string[]> {
    const adj: Record<string, string[]> = {};
    for (const n of state.nodes) adj[n.id] = [];
    for (const e of state.edges) {
      if (adj[e.from] && !adj[e.from].includes(e.to)) adj[e.from].push(e.to);
      if (adj[e.to] && !adj[e.to].includes(e.from)) adj[e.to].push(e.from);
    }
    return adj;
  }

  function setNodeStatus(id: string, status: GraphState['nodes'][number]['status']) {
    const n = state.nodes.find((x) => x.id === id);
    if (n) n.status = status;
  }

  // ========== 深度优先遍历 ==========
  function dfs(): Step[] {
    currentCode.value = 'dfs';
    state.algorithm = 'dfs';
    const steps: Step[] = [];
    const start = state.startId ?? state.nodes[0]?.id ?? null;

    steps.push({
      codeLine: 1,
      note: '从起点开始深度优先遍历，准备 visited 标记数组',
      action: () => {
        resetTraversal();
        currentNote.value = '初始化 visited 数组，沿一条路径尽可能深入';
      },
    });

    if (!start) {
      steps.push({
        codeLine: 9,
        note: '图为空，遍历结束',
        action: () => {
          currentNote.value = '图为空，请先选择示例图';
        },
      });
      return steps;
    }

    const adj = adjacency();
    const visited = new Set<string>();
    let ordinal = 0;

    const walk = (u: string) => {
      visited.add(u);
      ordinal++;
      const label = labelOf(u);
      const ord = ordinal;

      steps.push({
        codeLine: 3,
        note: `访问顶点 ${label}（第 ${ord} 个），压入递归栈`,
        action: () => {
          setNodeStatus(u, 'visiting');
          state.dfsStack.push(label);
          state.visitOrder.push(label);
          currentNote.value = `访问顶点 ${label}（第 ${ord} 个），压入递归栈`;
        },
      });

      for (const v of adj[u] ?? []) {
        if (!visited.has(v)) walk(v);
      }

      steps.push({
        codeLine: 8,
        note: `顶点 ${label} 的邻接点处理完毕，回溯出栈`,
        action: () => {
          setNodeStatus(u, 'visited');
          state.dfsStack.pop();
          currentNote.value = `顶点 ${label} 的邻接点处理完毕，回溯上一层`;
        },
      });
    };

    walk(start);

    steps.push({
      codeLine: 9,
      note: 'DFS 遍历结束',
      action: () => {
        currentNote.value = `DFS 遍历完成，访问序列：${state.visitOrder.join(' → ')}`;
      },
    });
    return steps;
  }

  // ========== 广度优先遍历 ==========
  function bfs(): Step[] {
    currentCode.value = 'bfs';
    state.algorithm = 'bfs';
    const steps: Step[] = [];
    const start = state.startId ?? state.nodes[0]?.id ?? null;

    steps.push({
      codeLine: 2,
      note: '初始化辅助队列，清空 visited 标记',
      action: () => {
        resetTraversal();
        currentNote.value = '初始化辅助队列与 visited 数组';
      },
    });

    if (!start) {
      steps.push({
        codeLine: 15,
        note: '图为空，遍历结束',
        action: () => {
          currentNote.value = '图为空，请先选择示例图';
        },
      });
      return steps;
    }

    const adj = adjacency();
    const visited = new Set<string>([start]);
    const queue: string[] = [start];
    const startLabel = labelOf(start);
    let ordinal = 1;

    steps.push({
      codeLine: 4,
      note: `访问起点 ${startLabel}（第 1 个），标记并入队`,
      action: () => {
        setNodeStatus(start, 'queued');
        state.bfsQueue.push(startLabel);
        state.visitOrder.push(startLabel);
        currentNote.value = `访问起点 ${startLabel}（第 1 个），标记并入队`;
      },
    });

    let guard = 0;
    while (queue.length > 0 && guard++ < 500) {
      const u = queue.shift()!;
      const uLabel = labelOf(u);

      steps.push({
        codeLine: 6,
        note: `队头 ${uLabel} 出队，检查其邻接点`,
        action: () => {
          setNodeStatus(u, 'visiting');
          state.bfsQueue.shift();
          currentNote.value = `队头 ${uLabel} 出队，检查其邻接点`;
        },
      });

      for (const v of adj[u] ?? []) {
        if (visited.has(v)) continue;
        visited.add(v);
        ordinal++;
        const ord = ordinal;
        const vLabel = labelOf(v);

        steps.push({
          codeLine: 10,
          note: `发现未访问邻接点 ${vLabel}（第 ${ord} 个），访问并入队`,
          action: () => {
            setNodeStatus(v, 'queued');
            state.bfsQueue.push(vLabel);
            state.visitOrder.push(vLabel);
            currentNote.value = `发现未访问邻接点 ${vLabel}（第 ${ord} 个），访问并入队`;
          },
        });
        queue.push(v);
      }

      steps.push({
        codeLine: 14,
        note: `顶点 ${uLabel} 的邻接点检查完毕`,
        action: () => {
          setNodeStatus(u, 'visited');
          currentNote.value = `顶点 ${uLabel} 的邻接点检查完毕`;
        },
      });
    }

    steps.push({
      codeLine: 15,
      note: 'BFS 遍历结束',
      action: () => {
        currentNote.value = `BFS 遍历完成，访问序列：${state.visitOrder.join(' → ')}`;
      },
    });
    return steps;
  }

  // ========== Prim 最小生成树 ==========
  function prim(): Step[] {
    currentCode.value = 'prim';
    state.algorithm = 'prim';
    const steps: Step[] = [];
    const start = state.startId ?? state.nodes[0]?.id ?? null;

    steps.push({
      codeLine: 1,
      note: '从起点开始构造最小生成树，每次选连接树内外的最小边',
      action: () => {
        resetTraversal();
        currentNote.value = 'Prim：初始化 lowcost 数组，从起点开始扩展生成树';
      },
    });

    if (!start) {
      steps.push({
        codeLine: 12,
        note: '图为空，无法构造生成树',
        action: () => {
          currentNote.value = '图为空，请先选择示例图';
        },
      });
      return steps;
    }

    const inTree = new Set<string>([start]);
    const startLabel = labelOf(start);
    let total = 0;

    steps.push({
      codeLine: 3,
      note: `把起点 ${startLabel} 加入生成树`,
      action: () => {
        setNodeStatus(start, 'visited');
        currentNote.value = `起点 ${startLabel} 加入生成树`;
      },
    });

    let guard = 0;
    while (inTree.size < state.nodes.length && guard++ < 200) {
      const crossing = state.edges.filter(
        (e) =>
          (inTree.has(e.from) && !inTree.has(e.to)) ||
          (inTree.has(e.to) && !inTree.has(e.from))
      );
      if (crossing.length === 0) break;

      const best = [...crossing].sort((a, b) => a.weight - b.weight)[0];
      const fromId = inTree.has(best.from) ? best.from : best.to;
      const toId = inTree.has(best.from) ? best.to : best.from;
      const fromLabel = labelOf(fromId);
      const toLabel = labelOf(toId);
      const weight = best.weight;
      const bestId = best.id;
      const candidateIds = crossing.map((e) => e.id);

      steps.push({
        codeLine: 6,
        note: `候选边中 ${fromLabel}-${toLabel} 的权值最小（${weight}）`,
        action: () => {
          for (const e of state.edges) if (e.status === 'candidate') e.status = 'normal';
          for (const e of state.edges) if (candidateIds.includes(e.id)) e.status = 'candidate';
          currentNote.value = `在候选边中选出最小边 ${fromLabel}-${toLabel}（权 ${weight}）`;
        },
      });

      total += weight;
      const totalAfter = total;
      steps.push({
        codeLine: 7,
        note: `选择边 ${fromLabel}-${toLabel}（权 ${weight}），把 ${toLabel} 加入生成树，累计权值 ${totalAfter}`,
        action: () => {
          const edge = state.edges.find((e) => e.id === bestId);
          if (edge) edge.status = 'selected';
          setNodeStatus(toId, 'visited');
          currentNote.value = `加入边 ${fromLabel}-${toLabel}（权 ${weight}），累计权值 ${totalAfter}`;
        },
      });

      inTree.add(toId);
    }

    steps.push({
      codeLine: 12,
      note: 'Prim 结束',
      action: () => {
        const sum = state.edges
          .filter((e) => e.status === 'selected')
          .reduce((s, e) => s + e.weight, 0);
        currentNote.value = `Prim 完成，最小生成树权值 = ${sum}`;
      },
    });
    return steps;
  }

  // ========== Kruskal 最小生成树 ==========
  function kruskal(): Step[] {
    currentCode.value = 'kruskal';
    state.algorithm = 'kruskal';
    const steps: Step[] = [];

    steps.push({
      codeLine: 2,
      note: '把所有边按权值升序排列，用并查集判断是否成环',
      action: () => {
        resetTraversal();
        currentNote.value = 'Kruskal：边按权值升序，依次尝试加入生成树';
      },
    });

    if (state.nodes.length === 0) {
      steps.push({
        codeLine: 10,
        note: '图为空，无法构造生成树',
        action: () => {
          currentNote.value = '图为空，请先选择示例图';
        },
      });
      return steps;
    }

    const parent: Record<string, string> = {};
    for (const n of state.nodes) parent[n.id] = n.id;
    const find = (x: string): string =>
      parent[x] === x ? x : (parent[x] = find(parent[x]));

    const sorted = [...state.edges].sort((a, b) => a.weight - b.weight);
    let total = 0;

    for (const edge of sorted) {
      const fromId = edge.from;
      const toId = edge.to;
      const fromLabel = labelOf(fromId);
      const toLabel = labelOf(toId);
      const weight = edge.weight;
      const edgeId = edge.id;

      steps.push({
        codeLine: 6,
        note: `检查边 ${fromLabel}-${toLabel}（权 ${weight}）是否成环`,
        action: () => {
          const e = state.edges.find((x) => x.id === edgeId);
          if (e) e.status = 'candidate';
          currentNote.value = `检查边 ${fromLabel}-${toLabel}（权 ${weight}）`;
        },
      });

      if (find(fromId) !== find(toId)) {
        parent[find(fromId)] = find(toId);
        total += weight;
        const totalAfter = total;

        steps.push({
          codeLine: 8,
          note: `两端不在同一集合，加入边 ${fromLabel}-${toLabel}，累计权值 ${totalAfter}`,
          action: () => {
            const e = state.edges.find((x) => x.id === edgeId);
            if (e) e.status = 'selected';
            setNodeStatus(fromId, 'visited');
            setNodeStatus(toId, 'visited');
            currentNote.value = `加入边 ${fromLabel}-${toLabel}（权 ${weight}），累计权值 ${totalAfter}`;
          },
        });
      } else {
        steps.push({
          codeLine: 6,
          note: `边 ${fromLabel}-${toLabel} 的两端已连通，舍弃`,
          action: () => {
            const e = state.edges.find((x) => x.id === edgeId);
            if (e) e.status = 'rejected';
            currentNote.value = `边 ${fromLabel}-${toLabel} 会构成回路，舍弃`;
          },
        });
      }
    }

    steps.push({
      codeLine: 10,
      note: 'Kruskal 结束',
      action: () => {
        const sum = state.edges
          .filter((e) => e.status === 'selected')
          .reduce((s, e) => s + e.weight, 0);
        currentNote.value = `Kruskal 完成，最小生成树权值 = ${sum}`;
      },
    });
    return steps;
  }

  // ========== Dijkstra 单源最短路径 ==========
  function dijkstra(): Step[] {
    currentCode.value = 'dijkstra';
    state.algorithm = 'dijkstra';
    const steps: Step[] = [];
    const start = state.startId ?? state.nodes[0]?.id ?? null;

    steps.push({
      codeLine: 1,
      note: '以起点为源点执行 Dijkstra，逐步确定各顶点最短距离',
      action: () => {
        resetTraversal();
        currentNote.value = 'Dijkstra：初始化距离数组，起点距离为 0';
      },
    });

    if (!start) {
      steps.push({
        codeLine: 14,
        note: '图为空，无法计算最短路径',
        action: () => {
          currentNote.value = '图为空，请先选择示例图';
        },
      });
      return steps;
    }

    const ids = state.nodes.map((n) => n.id);
    const dist: Record<string, number> = {};
    for (const id of ids) dist[id] = -1;
    dist[start] = 0;

    // 源点直连的邻接点先取边权（对应伪代码 dist[i] = arcs[v0][i]）
    const initEdgeIds: string[] = [];
    const queuedIds: string[] = [];
    for (const e of state.edges) {
      const otherId = e.from === start ? e.to : e.to === start ? e.from : null;
      if (!otherId) continue;
      queuedIds.push(otherId);
      if (dist[otherId] === -1 || e.weight < dist[otherId]) {
        dist[otherId] = e.weight;
        initEdgeIds.push(e.id);
      }
    }

    const initDist = { ...dist };
    const startLabel = labelOf(start);
    const visited = new Set<string>([start]);
    const initText = ids
      .filter((id) => id !== start)
      .map((id) => `${labelOf(id)}=${dist[id] === -1 ? '∞' : dist[id]}`)
      .join('，');

    steps.push({
      codeLine: 3,
      note: `初始化：d(${startLabel}) = 0，${initText}`,
      action: () => {
        state.distance = { ...initDist };
        setNodeStatus(start, 'visited');
        for (const id of queuedIds) setNodeStatus(id, 'queued');
        for (const eid of initEdgeIds) {
          const e = state.edges.find((x) => x.id === eid);
          if (e) e.status = 'selected';
        }
        currentNote.value = `初始化距离：d(${startLabel}) = 0，${initText}`;
      },
    });

    for (let iter = 1; iter < ids.length; iter++) {
      let k: string | null = null;
      let best = Number.POSITIVE_INFINITY;
      for (const id of ids) {
        if (!visited.has(id) && dist[id] >= 0 && dist[id] < best) {
          best = dist[id];
          k = id;
        }
      }
      if (!k) break;

      const kId: string = k;
      const kLabel = labelOf(kId);
      const kDist = best;

      steps.push({
        codeLine: 8,
        note: `选择距离最小的未访问顶点 ${kLabel}（d = ${kDist}）`,
        action: () => {
          setNodeStatus(kId, 'visiting');
          state.distance = { ...dist };
          currentNote.value = `选中顶点 ${kLabel}，当前距离 ${kDist}`;
        },
      });

      visited.add(kId);

      steps.push({
        codeLine: 9,
        note: `顶点 ${kLabel} 的最短距离确定为 ${kDist}`,
        action: () => {
          setNodeStatus(kId, 'visited');
          currentNote.value = `${kLabel} 的最短距离确定为 ${kDist}`;
        },
      });

      for (const edge of state.edges) {
        const otherId =
          edge.from === kId ? edge.to : edge.to === kId ? edge.from : null;
        if (!otherId || visited.has(otherId)) continue;
        const newDist = kDist + edge.weight;
        if (dist[otherId] !== -1 && newDist >= dist[otherId]) continue;

        dist[otherId] = newDist;
        const otherLabel = labelOf(otherId);
        const edgeId = edge.id;

        steps.push({
          codeLine: 12,
          note: `松弛边 ${kLabel}-${otherLabel}：d(${otherLabel}) 更新为 ${newDist}`,
          action: () => {
            const e = state.edges.find((x) => x.id === edgeId);
            if (e) e.status = 'selected';
            setNodeStatus(otherId, 'queued');
            state.distance = { ...state.distance, [otherId]: newDist };
            currentNote.value = `经 ${kLabel} 到 ${otherLabel} 更短，d(${otherLabel}) = ${newDist}`;
          },
        });
      }
    }

    steps.push({
      codeLine: 14,
      note: 'Dijkstra 结束',
      action: () => {
        const parts = state.nodes.map((n) => {
          const d = state.distance[n.id];
          return `${n.label}=${d === undefined || d === -1 ? '∞' : d}`;
        });
        currentNote.value = `Dijkstra 完成：${parts.join(', ')}`;
      },
    });
    return steps;
  }

  function run(algorithm: GraphAlgorithm): Step[] {
    switch (algorithm) {
      case 'bfs':
        return bfs();
      case 'prim':
        return prim();
      case 'kruskal':
        return kruskal();
      case 'dijkstra':
        return dijkstra();
      default:
        return dfs();
    }
  }

  return {
    state,
    currentCode,
    currentNote,
    buildPreset,
    setKind,
    setStart,
    clear,
    dfs,
    bfs,
    prim,
    kruskal,
    dijkstra,
    run,
  };
}
