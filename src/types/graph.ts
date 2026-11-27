/**
 * types/graph.ts — 图模块类型
 *
 * 采用无向图的固定布局：结点坐标由预设数据提供，
 * 遍历过程只改变 status 与访问序列 / 辅助栈队列。
 */

/** 存储结构：邻接矩阵 / 邻接表 */
export type GraphKind = 'matrix' | 'list';

export type GraphNodeStatus = 'normal' | 'visiting' | 'visited' | 'queued';

/** 边的动画状态：候选边 / 已选入生成树或最短路树 / 被舍弃 */
export type GraphEdgeStatus = 'normal' | 'candidate' | 'selected' | 'rejected';

export interface GraphNode {
  id: string;
  label: string;
  x: number;
  y: number;
  status: GraphNodeStatus;
}

/** 带权无向边（from / to 不分方向） */
export interface GraphEdge {
  id: string;
  from: string;
  to: string;
  weight: number;
  status: GraphEdgeStatus;
}

export interface GraphState {
  kind: GraphKind;
  nodes: GraphNode[];
  edges: GraphEdge[];
  /** 最近一次运行的算法 */
  algorithm: GraphAlgorithm;
  /** 遍历起点 / 生成树根 / 最短路径源点 */
  startId: string | null;
  /** 访问序列（存放结点 label） */
  visitOrder: string[];
  /** DFS 递归栈内容 */
  dfsStack: string[];
  /** BFS 辅助队列内容 */
  bfsQueue: string[];
  /** Dijkstra 距离表，-1 表示无穷 */
  distance: Record<string, number>;
}

export type GraphAlgorithm = 'dfs' | 'bfs' | 'prim' | 'kruskal' | 'dijkstra';

/** 当前代码面板展示的操作：init 表示还没开始遍历 */
export type GraphOpType = 'init' | GraphAlgorithm;
