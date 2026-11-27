/**
 * data/code-snippets-graph.ts — C 语言伪代码（DFS / BFS）+ 示例图
 * 行号从 1 开始，与 Step.codeLine 对应
 */
import type { CodeSnippet } from './code-snippets';

// ========== 深度优先遍历（递归） ==========
export const GRAPH_DFS: CodeSnippet = {
  lines: [
    'void DFS(MGraph G, int v, bool visited[]) {',      // 1
    '  visited[v] = true;',                              // 2  标记已访问
    '  printf("%c ", G.vexs[v]);',                       // 3  访问顶点
    '  for (int w = 0; w < G.vexnum; w++) {',            // 4  依次检查邻接点
    '    if (G.arcs[v][w] && !visited[w]) {',            // 5
    '      DFS(G, w, visited);',                         // 6  递归深入
    '    }',                                             // 7
    '  }',                                               // 8  回溯
    '}',                                                 // 9
  ],
};

// ========== 广度优先遍历（辅助队列） ==========
export const GRAPH_BFS: CodeSnippet = {
  lines: [
    'void BFS(MGraph G, int v) {',                       // 1
    '  InitQueue(Q);',                                    // 2  初始化辅助队列
    '  visited[v] = true;',                               // 3  标记起点
    '  printf("%c ", G.vexs[v]);  EnQueue(Q, v);',        // 4  访问起点并入队
    '  while (!QueueEmpty(Q)) {',                         // 5
    '    DeQueue(Q, u);',                                 // 6  队头出队
    '    for (int w = 0; w < G.vexnum; w++) {',           // 7  检查 u 的邻接点
    '      if (G.arcs[u][w] && !visited[w]) {',           // 8
    '        visited[w] = true;',                         // 9  标记已访问
    '        printf("%c ", G.vexs[w]);',                  // 10 访问邻接点
    '        EnQueue(Q, w);',                             // 11 邻接点入队
    '      }',                                            // 12
    '    }',                                              // 13
    '  }',                                                // 14 队列空则结束
    '}',                                                  // 15
  ],
};

// ========== 示例图 ==========
export interface GraphPresetNode {
  id: string;
  label: string;
  x: number;
  y: number;
}

export interface GraphPreset {
  id: string;
  name: string;
  description: string;
  nodes: GraphPresetNode[];
  /** 无向边，元素为 [from, to] 的结点 id */
  edges: [string, string][];
  /** 以第一个结点为起点的预期遍历顺序（便于自测） */
  expected: { dfs: string; bfs: string };
}

export const GRAPH_PRESETS: GraphPreset[] = [
  {
    id: 'sample',
    name: '六点含环图',
    description: '6 个顶点、7 条边，含多条回路，适合对比 DFS 与 BFS 的访问差异',
    nodes: [
      { id: 'v1', label: 'A', x: 100, y: 70 },
      { id: 'v2', label: 'B', x: 300, y: 60 },
      { id: 'v3', label: 'C', x: 500, y: 80 },
      { id: 'v4', label: 'D', x: 140, y: 250 },
      { id: 'v5', label: 'E', x: 340, y: 270 },
      { id: 'v6', label: 'F', x: 540, y: 250 },
    ],
    edges: [
      ['v1', 'v2'],
      ['v2', 'v3'],
      ['v1', 'v4'],
      ['v2', 'v5'],
      ['v3', 'v6'],
      ['v4', 'v5'],
      ['v5', 'v6'],
    ],
    // 邻居按 edges 出现顺序收集
    expected: { dfs: 'A → B → C → F → E → D', bfs: 'A → B → D → C → E → F' },
  },
  {
    id: 'tree',
    name: '树状图',
    description: '7 个顶点的树结构，DFS 一路向下，BFS 逐层推进',
    nodes: [
      { id: 'v1', label: 'A', x: 330, y: 60 },
      { id: 'v2', label: 'B', x: 180, y: 150 },
      { id: 'v3', label: 'C', x: 480, y: 150 },
      { id: 'v4', label: 'D', x: 80, y: 270 },
      { id: 'v5', label: 'E', x: 280, y: 270 },
      { id: 'v6', label: 'F', x: 400, y: 270 },
      { id: 'v7', label: 'G', x: 600, y: 270 },
    ],
    edges: [
      ['v1', 'v2'],
      ['v1', 'v3'],
      ['v2', 'v4'],
      ['v2', 'v5'],
      ['v3', 'v6'],
      ['v3', 'v7'],
    ],
    expected: { dfs: 'A → B → D → E → C → F → G', bfs: 'A → B → C → D → E → F → G' },
  },
  {
    id: 'grid',
    name: '2 × 3 方格图',
    description: '6 个顶点组成两个相邻方格，含 4 条回路，观察深度优先如何绕圈',
    nodes: [
      { id: 'v1', label: 'A', x: 120, y: 90 },
      { id: 'v2', label: 'B', x: 340, y: 90 },
      { id: 'v3', label: 'C', x: 560, y: 90 },
      { id: 'v4', label: 'D', x: 120, y: 250 },
      { id: 'v5', label: 'E', x: 340, y: 250 },
      { id: 'v6', label: 'F', x: 560, y: 250 },
    ],
    edges: [
      ['v1', 'v2'],
      ['v2', 'v3'],
      ['v1', 'v4'],
      ['v4', 'v5'],
      ['v2', 'v5'],
      ['v5', 'v6'],
      ['v3', 'v6'],
    ],
    expected: { dfs: 'A → B → C → F → E → D', bfs: 'A → B → D → C → E → F' },
  },
];
