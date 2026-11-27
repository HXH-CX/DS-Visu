/**
 * types/search.ts — 查找模块类型
 *
 * 一个 Tab 下包含四种查找：
 *   sequential 顺序查找 / binary 二分查找 —— 横向数组
 *   bst 二叉搜索树 —— 链式结点
 *   hash 哈希表 —— 链地址法（数组 + 单链）
 * 三种视图共用 comparisons 统计比较次数。
 */

export type SearchKind = 'sequential' | 'binary' | 'bst' | 'hash';

/** 数组单元格 / 哈希链结点的状态 */
export type SearchCellStatus = 'normal' | 'comparing' | 'found' | 'excluded';

export interface SearchCell {
  id: string;
  value: number;
  status: SearchCellStatus;
}

// ========== 二叉搜索树 ==========
export type BstNodeStatus = 'normal' | 'visiting' | 'found';

export interface BstNode {
  id: string;
  value: number;
  leftId: string | null;
  rightId: string | null;
  status: BstNodeStatus;
}

export interface BstState {
  rootId: string | null;
  nodes: Record<string, BstNode>;
  /** 查找路径上的结点值，按访问顺序 */
  searchPath: number[];
  foundId: string | null;
}

// ========== 哈希表（链地址法） ==========
export interface HashEntry {
  key: number;
  status: SearchCellStatus;
}

export interface HashBucket {
  index: number;
  entries: HashEntry[];
  status: SearchCellStatus;
}

export interface HashState {
  buckets: HashBucket[];
  found: boolean | null;
}

export interface SearchState {
  kind: SearchKind;

  // 顺序查找 / 二分查找
  cells: SearchCell[];
  target: number | null;
  /** null 表示尚未查找，-1 表示查找失败，>= 0 为命中下标 */
  foundIndex: number | null;
  low: number;
  high: number;
  mid: number;

  /** 三种视图共用的比较次数 */
  comparisons: number;

  bst: BstState;
  hash: HashState;
}

/** 当前代码面板展示的操作：init 表示还没开始查找 */
export type SearchOpType = 'init' | 'sequential' | 'binary' | 'bst' | 'hash';
