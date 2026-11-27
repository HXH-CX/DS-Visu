/**
 * types/tree.ts — 二叉树相关类型
 *
 * 链式存储：每个结点保存 leftId / rightId，根结点由 rootId 指向。
 * 遍历过程中用 status 表示结点当前的动画状态：
 *   normal   普通
 *   visiting 正在访问（进入递归 / 出队）
 *   visited  已访问（已加入遍历序列）
 *   queued   已入队（层次遍历等待出队）
 */

/** 四种遍历方式 */
export type TreeTraversal = 'preorder' | 'inorder' | 'postorder' | 'levelorder';

/** 结点动画状态 */
export type TreeNodeStatus = 'normal' | 'visiting' | 'visited' | 'queued';

export interface TreeNode {
  id: string;
  value: number | string;
  leftId: string | null;
  rightId: string | null;
  status: TreeNodeStatus;
}

export interface TreeState {
  rootId: string | null;
  nodes: Record<string, TreeNode>;
  /** 遍历序列（访问顺序），动画过程中逐步增长 */
  visitOrder: (number | string)[];
}

/** 当前代码面板展示的操作：init 表示还没开始遍历 */
export type TreeOpType = 'init' | TreeTraversal;
