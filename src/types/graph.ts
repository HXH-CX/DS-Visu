/**
 * types/graph.ts — 图模块类型
 *
 * 采用无向图的固定布局：结点坐标由预设数据提供，
 * 遍历过程只改变 status 与访问序列 / 辅助栈队列。
 */

/** 存储结构：邻接矩阵 / 邻接表 */
export type GraphKind = 'matrix' | 'list';

export type GraphNodeStatus = 'normal' | 'visiting' | 'visited' | 'queued';

export interface GraphNode {
  id: string;
  label: string;
  x: number;
  y: number;
  status: GraphNodeStatus;
}

/** 无向边（from / to 不分方向） */
export interface GraphEdge {
  id: string;
  from: string;
  to: string;
}

export interface GraphState {
  kind: GraphKind;
  nodes: GraphNode[];
  edges: GraphEdge[];
  /** 遍历起点 */
  startId: string | null;
  /** 访问序列（存放结点 label） */
  visitOrder: string[];
  /** DFS 递归栈内容 */
  dfsStack: string[];
  /** BFS 辅助队列内容 */
  bfsQueue: string[];
}

export type GraphAlgorithm = 'dfs' | 'bfs';

/** 当前代码面板展示的操作：init 表示还没开始遍历 */
export type GraphOpType = 'init' | GraphAlgorithm;
