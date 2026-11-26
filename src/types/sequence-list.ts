/**
 * types/sequence-list.ts — 顺序表相关类型
 */

export type ElementStatus = 'normal' | 'active' | 'deleting' | 'inserting' | 'moving';

export interface SeqElement {
  id: string;             // 唯一标识（SVG key）
  value: number | string; // 元素值
  index: number;          // 当前下标
  status: ElementStatus;  // 视觉状态
}

export interface SequenceListState {
  elements: SeqElement[];
  capacity: number;  // 总容量
  length: number;    // 当前长度
}

export type SeqOpType =
  | 'init'
  | 'insert'
  | 'remove'
  | 'update'
  | 'find'
  | 'clear';
