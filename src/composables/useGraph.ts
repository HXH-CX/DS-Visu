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
    startId: null,
    visitOrder: [],
    dfsStack: [],
    bfsQueue: [],
  });

  const currentCode = ref<GraphOpType>('init');
  const currentNote = ref<string>('');

  // ========== 建图 ==========
  function resetTraversal() {
    for (const n of state.nodes) n.status = 'normal';
    state.visitOrder = [];
    state.dfsStack = [];
    state.bfsQueue = [];
  }

  function load(preset: GraphPreset) {
    state.nodes = preset.nodes.map((n) => ({
      id: n.id,
      label: n.label,
      x: n.x,
      y: n.y,
      status: 'normal',
    }));
    state.edges = preset.edges.map(([from, to], i) => {
      const edge: GraphEdge = { id: `ge-${i}-${from}-${to}`, from, to };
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

  function run(algorithm: GraphAlgorithm): Step[] {
    return algorithm === 'dfs' ? dfs() : bfs();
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
    run,
  };
}
