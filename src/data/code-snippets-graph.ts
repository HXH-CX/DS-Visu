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
  python: [
    'def dfs(G, v, visited):',                                     // 1
    '    visited[v] = True',                                         // 2
    '    print(G.vexs[v], end=" ")',                                 // 3
    '    for w in range(G.vexnum):',                                 // 4
    '        if G.arcs[v][w] and not visited[w]:',                   // 5
    '            dfs(G, w, visited)',                                // 6
    '        # if 结束',                                             // 7
    '    # 回溯',                                                    // 8
    '    # 函数结束',                                                // 9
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
  python: [
    'def bfs(G, v):',                                              // 1
    '    Q = []                       # 初始化辅助队列',           // 2
    '    visited[v] = True',                                         // 3
    '    print(G.vexs[v], end=" "); Q.append(v)',                    // 4
    '    while Q:',                                                  // 5
    '        u = Q.pop(0)',                                          // 6
    '        for w in range(G.vexnum):',                             // 7
    '            if G.arcs[u][w] and not visited[w]:',               // 8
    '                visited[w] = True',                             // 9
    '                print(G.vexs[w], end=" ")',                     // 10
    '                Q.append(w)',                                   // 11
    '            # if 结束',                                          // 12
    '        # for 结束',                                             // 13
    '    # 队列空则结束',                                             // 14
    '    # 函数结束',                                                // 15
  ],
};

// ========== Prim 最小生成树 ==========
export const GRAPH_PRIM: CodeSnippet = {
  lines: [
    'void Prim(MGraph G, int v0) {',                     // 1
    '  for (int i = 0; i < G.vexnum; i++)',               // 2
    '    lowcost[i] = G.arcs[v0][i];',                    // 3  初始化候选边
    '  lowcost[v0] = 0;',                                 // 4
    '  for (int i = 1; i < G.vexnum; i++) {',             // 5
    '    int k = MinEdge(lowcost);',                      // 6  选权值最小的候选边
    '    printf("边(%d,%d) 权=%d", ...);',                // 7  加入生成树
    '    lowcost[k] = 0;',                                // 8
    '    for (int j = 0; j < G.vexnum; j++)',             // 9
    '      if (G.arcs[k][j] < lowcost[j])',               // 10 更新候选边
    '        lowcost[j] = G.arcs[k][j];',                 // 11
    '  }',                                                // 12
    '}',                                                  // 13
  ],
  python: [
    'def prim(G, v0):',                                            // 1
    '    for i in range(G.vexnum):',                                 // 2
    '        lowcost[i] = G.arcs[v0][i]',                            // 3
    '    lowcost[v0] = 0',                                           // 4
    '    for i in range(1, G.vexnum):',                              // 5
    '        k = min_edge(lowcost)',                                 // 6
    '        print("边", k, lowcost[k])',                            // 7
    '        lowcost[k] = 0',                                        // 8
    '        for j in range(G.vexnum):',                             // 9
    '            if G.arcs[k][j] < lowcost[j]:',                     // 10
    '                lowcost[j] = G.arcs[k][j]',                     // 11
    '    # 外层结束',                                                // 12
    '    # 函数结束',                                                // 13
  ],
};

// ========== Kruskal 最小生成树 ==========
export const GRAPH_KRUSKAL: CodeSnippet = {
  lines: [
    'void Kruskal(MGraph G) {',                          // 1
    '  SortEdges(G.edges);',                              // 2  按权值升序
    '  InitUF(G.vexnum);',                                // 3  并查集初始化
    '  for (int i = 0; i < G.edgenum; i++) {',            // 4
    '    u = G.edges[i].u;  v = G.edges[i].v;',           // 5
    '    if (Find(u) != Find(v)) {',                      // 6  不构成回路
    '      Union(u, v);',                                 // 7  合并集合
    '      printf("边(%d,%d) 权=%d", ...);',              // 8  加入生成树
    '    }',                                              // 9
    '  }',                                                // 10
    '}',                                                  // 11
  ],
  python: [
    'def kruskal(G):',                                             // 1
    '    G.edges.sort(key=lambda e: e.w)',                           // 2
    '    init_uf(G.vexnum)',                                         // 3
    '    for i in range(G.edgenum):',                                // 4
    '        u, v = G.edges[i].u, G.edges[i].v',                     // 5
    '        if find(u) != find(v):',                                // 6
    '            union(u, v)',                                       // 7
    '            print("边", u, v)',                                 // 8
    '        # if 结束',                                             // 9
    '    # 遍历结束',                                                // 10
    '    # 函数结束',                                                // 11
  ],
};

// ========== Dijkstra 单源最短路径 ==========
export const GRAPH_DIJKSTRA: CodeSnippet = {
  lines: [
    'void Dijkstra(MGraph G, int v0) {',                 // 1
    '  for (int i = 0; i < G.vexnum; i++) {',             // 2
    '    dist[i] = G.arcs[v0][i];',                       // 3  初始化距离
    '    visited[i] = false;',                            // 4
    '  }',                                                // 5
    '  dist[v0] = 0;  visited[v0] = true;',               // 6
    '  for (int i = 1; i < G.vexnum; i++) {',             // 7
    '    int k = MinDist(dist, visited);',                // 8  选最近未访问顶点
    '    visited[k] = true;',                             // 9
    '    for (int j = 0; j < G.vexnum; j++)',             // 10
    '      if (!visited[j] && dist[k] + G.arcs[k][j] < dist[j])', // 11 松弛
    '        dist[j] = dist[k] + G.arcs[k][j];',         // 12
    '  }',                                                // 13
    '}',                                                  // 14
  ],
  python: [
    'def dijkstra(G, v0):',                                        // 1
    '    for i in range(G.vexnum):',                                 // 2
    '        dist[i] = G.arcs[v0][i]',                               // 3
    '        visited[i] = False',                                    // 4
    '    # 初始化结束',                                              // 5
    '    dist[v0] = 0; visited[v0] = True',                          // 6
    '    for i in range(1, G.vexnum):',                              // 7
    '        k = min_dist(dist, visited)',                           // 8
    '        visited[k] = True',                                     // 9
    '        for j in range(G.vexnum):',                             // 10
    '            if not visited[j] and dist[k] + G.arcs[k][j] < dist[j]:', // 11
    '                dist[j] = dist[k] + G.arcs[k][j]',              // 12
    '    # 外层结束',                                                // 13
    '    # 函数结束',                                                // 14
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
  /** 带权无向边，元素为 [from, to, weight] 的结点 id */
  edges: [string, string, number][];
  /** 以第一个结点为起点的预期结果（便于自测） */
  expected: { dfs: string; bfs: string; prim: number; dijkstra: string };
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
      ['v1', 'v2', 6],
      ['v2', 'v3', 5],
      ['v1', 'v4', 3],
      ['v2', 'v5', 7],
      ['v3', 'v6', 4],
      ['v4', 'v5', 2],
      ['v5', 'v6', 6],
    ],
    // 邻居按 edges 出现顺序收集
    expected: {
      dfs: 'A → B → C → F → E → D',
      bfs: 'A → B → D → C → E → F',
      prim: 20,
      dijkstra: 'A=0, B=6, C=11, D=3, E=5, F=11',
    },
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
      ['v1', 'v2', 4],
      ['v1', 'v3', 5],
      ['v2', 'v4', 3],
      ['v2', 'v5', 6],
      ['v3', 'v6', 2],
      ['v3', 'v7', 7],
    ],
    expected: {
      dfs: 'A → B → D → E → C → F → G',
      bfs: 'A → B → C → D → E → F → G',
      prim: 27,
      dijkstra: 'A=0, B=4, C=5, D=7, E=10, F=7, G=12',
    },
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
      ['v1', 'v2', 2],
      ['v2', 'v3', 3],
      ['v1', 'v4', 4],
      ['v4', 'v5', 5],
      ['v2', 'v5', 6],
      ['v5', 'v6', 7],
      ['v3', 'v6', 8],
    ],
    expected: {
      dfs: 'A → B → C → F → E → D',
      bfs: 'A → B → D → C → E → F',
      prim: 21,
      dijkstra: 'A=0, B=2, C=5, D=4, E=8, F=13',
    },
  },
];
