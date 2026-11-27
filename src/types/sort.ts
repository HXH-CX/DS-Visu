/**
 * types/sort.ts — 排序模块类型
 *
 * 柱状图按数组下标水平排列，每根柱子固定一个 id；
 * 排序过程中交换的是柱子的 value，status 表示当前动画状态。
 */

export type SortAlgorithm = 'bubble' | 'selection' | 'insertion' | 'quick' | 'heap';

export type SortBarStatus = 'normal' | 'comparing' | 'swapping' | 'pivot' | 'sorted';

export interface SortBar {
  id: string;
  value: number;
  status: SortBarStatus;
}

export interface SortState {
  bars: SortBar[];
  algorithm: SortAlgorithm;
  comparisons: number;
  swaps: number;
}

/** 当前代码面板展示的操作：init 表示还没开始排序 */
export type SortOpType = 'init' | SortAlgorithm;
